"""Generate a source-backed endpoint inventory for the Expense Tracker repository.

The scanner intentionally reports evidence rather than declaring routes unused.
Human annotations belong in scripts/endpoint_inventory_overrides.yml and are
merged into the generated JSON by documentation workflows.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "Expense-tracking-backend"
FRONTENDS = [ROOT / "expense-tracking-frontend", ROOT / "expense-tracker-mobile"]

MAPPING = re.compile(
    r"@(?P<annotation>RequestMapping|GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping)"
    r"(?:\s*\([^)]*\))?"
)
VALUE = re.compile(r"(?:value|path)\s*=\s*\{?\"([^\"]*)\"")
SINGLE = re.compile(r'^\s*\(?\s*"([^"]*)"')
REQUEST = re.compile(r"(?P<method>GET|POST|PUT|DELETE|PATCH)")
JAVA_CLASS = re.compile(r"\bclass\s+([A-Za-z0-9_]+)")


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def annotation_path(annotation: str) -> str:
    match = VALUE.search(annotation)
    if match:
        return match.group(1)
    match = SINGLE.search(annotation)
    return match.group(1) if match else ""


def scan_controller(path: Path) -> list[dict[str, str]]:
    text = path.read_text(encoding="utf-8", errors="ignore")
    class_match = re.search(
        r"@RequestMapping(?:\s*\((?P<args>[^)]*)\))?\s*"
        r"(?:public\s+)?(?:abstract\s+)?class\s+",
        text,
    )
    class_base = ""
    if class_match:
        class_base = annotation_path(class_match.group("args") or "")
    class_name = JAVA_CLASS.search(text)
    service = path.parts[-4] if len(path.parts) >= 4 else ""
    entries: list[dict[str, str]] = []
    for match in MAPPING.finditer(text):
        annotation = match.group(0)
        name = match.group("annotation")
        if name == "RequestMapping" and match.start() == (class_match.start() if class_match else -1):
            continue
        if name == "RequestMapping":
            methods = REQUEST.findall(annotation) or ["ANY"]
        else:
            methods = [name.replace("Mapping", "").upper()]
        route = annotation_path(annotation[annotation.find("(") + 1 : -1])
        route = f"{class_base.rstrip('/')}/{route.lstrip('/')}".rstrip("/") or "/"
        line = text.count("\n", 0, match.start()) + 1
        for method in methods:
            entries.append(
                {
                    "service": service,
                    "controller": class_name.group(1) if class_name else path.stem,
                    "method": method,
                    "path": route,
                    "source": relative(path),
                    "line": str(line),
                }
            )
    return entries


def scan_backend() -> list[dict[str, str]]:
    entries: list[dict[str, str]] = []
    for path in BACKEND.glob("**/src/main/java/**/*Controller.java"):
        entries.extend(scan_controller(path))
    return entries


def scan_frontend_references() -> list[dict[str, str]]:
    entries: list[dict[str, str]] = []
    route_pattern = re.compile(
        r"""(?P<method>api\.(?:get|post|put|delete|patch)|fetch)\s*\(\s*["'`]"""
        r"""(?P<path>[^"'`$]+)"""
    )
    for frontend in FRONTENDS:
        for path in frontend.glob("src/**/*"):
            if not path.is_file() or path.suffix not in {".js", ".jsx", ".ts", ".tsx"}:
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            for match in route_pattern.finditer(text):
                method = match.group("method").split(".")[-1].upper()
                if method == "FETCH":
                    method = "FETCH"
                entries.append(
                    {
                        "frontend": frontend.name,
                        "method": method,
                        "path": match.group("path").strip(),
                        "source": relative(path),
                        "line": str(text.count("\n", 0, match.start()) + 1),
                    }
                )
    return entries


def scan_gateway() -> list[dict[str, str]]:
    entries: list[dict[str, str]] = []
    for path in BACKEND.glob("**/src/main/resources/application.y*ml"):
        text = path.read_text(encoding="utf-8", errors="ignore")
        for match in re.finditer(r"-\s+Path=([^\n]+)", text):
            entries.append(
                {
                    "source": relative(path),
                    "path": match.group(1).strip(),
                    "line": str(text.count("\n", 0, match.start()) + 1),
                }
            )
    return entries


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "endpoint-inventory.json",
        help="Output JSON path",
    )
    args = parser.parse_args()
    payload = {
        "generatedFrom": str(ROOT),
        "backendControllers": scan_backend(),
        "frontendReferences": scan_frontend_references(),
        "gatewayRoutes": scan_gateway(),
        "notes": [
            "This is a source evidence inventory, not an unused-route detector.",
            "Merge scripts/endpoint_inventory_overrides.yml for human-reviewed consumers and actions.",
            "Runtime mapping checks remain required for final verification.",
        ],
    }
    args.output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(
        f"wrote {args.output} "
        f"({len(payload['backendControllers'])} controller mappings, "
        f"{len(payload['frontendReferences'])} frontend references, "
        f"{len(payload['gatewayRoutes'])} gateway route declarations)"
    )


if __name__ == "__main__":
    main()
