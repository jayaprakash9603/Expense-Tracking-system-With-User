package com.jaya.automation.bdd.steps.common;

import com.jaya.automation.bdd.context.BddWorld;
import com.jaya.automation.core.config.AutomationConfig;
import com.jaya.automation.core.config.ConfigLoader;
import com.jaya.automation.core.context.TestContext;
import com.jaya.automation.core.logging.AutomationLogger;
import com.jaya.automation.core.logging.LoggerFactory;
import com.jaya.automation.core.ui.UiEngine;
import io.cucumber.datatable.DataTable;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public abstract class AbstractStepDefinition {
    private static final AutomationLogger LOG = LoggerFactory.getLogger(AbstractStepDefinition.class);

    protected static final String ID = "id";

    protected static final String REUSE_ID = "reuseId";

    private static final ThreadLocal<Map<String, TestContext>> TEST_CONTEXT_MAP = ThreadLocal.withInitial(HashMap::new);

    public static Map<String, TestContext> getTestContextMap() {
        return TEST_CONTEXT_MAP.get();
    }

    public static TestContext getTestContext(String id) {
        return TEST_CONTEXT_MAP.get().get(id);
    }

    public static void setTestContext(String id, TestContext testContext) {
        TEST_CONTEXT_MAP.get().put(id, testContext);
    }

    public Map<String, TestContext> toTestContext(DataTable dataTable) {
        List<Map<String, String>> rows = dataTable.asMaps(String.class, String.class);
        Map<String, TestContext> contextMap = TEST_CONTEXT_MAP.get();

        for (Map<String, String> columns : rows) {
            String id = columns.get(ID);
            if (id == null || id.isBlank()) {
                throw new IllegalArgumentException("DataTable row must have a non-empty 'id' column");
            }

            TestContext context;
            if (contextMap.containsKey(id)) {
                context = contextMap.get(id);
            } else {
                context = new TestContext(resolveConfig());
            }

            String reuseId = columns.get(REUSE_ID);
            if (reuseId != null && !reuseId.isBlank()) {
                TestContext sourceContext = contextMap.get(reuseId);
                if (sourceContext != null) {
                    context.copyFrom(sourceContext);
                    context.setReuseId(reuseId);
                    LOG.info("Reused context from '{}' into '{}'", reuseId, id);
                } else {
                    LOG.warn("Reuse ID '{}' not found in context map — skipping copy", reuseId);
                }
            }

            context.applyDataTableColumns(columns);

            BddWorld.registerScenarioId(id);

            contextMap.put(id, context);
        }

        return contextMap;
    }

    public List<TestContext> getReuseTestContextObjects(String reuseIds) {
        if (reuseIds == null || reuseIds.isBlank()) {
            return List.of();
        }
        Map<String, TestContext> contextMap = TEST_CONTEXT_MAP.get();
        return java.util.Arrays.stream(reuseIds.split(","))
                .map(String::trim)
                .filter(id -> !id.isBlank())
                .map(id -> {
                    TestContext ctx = contextMap.get(id);
                    if (ctx == null) {
                        throw new IllegalStateException("Reuse context not found for ID: " + id);
                    }
                    return ctx;
                })
                .toList();
    }

    public UiEngine getUiEngine(String id) {
        TestContext context = getTestContext(id);
        if (context == null) {
            throw new IllegalStateException("No TestContext found for scenario ID: " + id);
        }
        UiEngine engine = context.uiEngine();
        if (engine == null) {

            engine = BddWorld.testContext().uiEngine();
            if (engine != null) {
                context.setUiEngine(engine);
            }
        }
        return engine;
    }

    public static void clearContextMap() {
        TEST_CONTEXT_MAP.get().clear();
        TEST_CONTEXT_MAP.remove();
    }

    protected String resolveDynamic(String value) {
        return BddWorld.scenarioDataBinder().resolveValue(value);
    }

    protected String dataValue(String key, String fallback) {
        String rawValue = BddWorld.dataRow().get(key);
        if (rawValue == null || rawValue.isBlank()) {
            return resolveDynamic(fallback);
        }
        return resolveDynamic(rawValue);
    }

    protected Map<String, String> textMap(DataTable dataTable) {
        return BddWorld.scenarioDataBinder().textMap(dataTable);
    }

    protected Map<String, Object> objectMap(DataTable dataTable) {
        return BddWorld.scenarioDataBinder().objectMap(dataTable);
    }

    private AutomationConfig resolveConfig() {
        try {
            return BddWorld.config();
        } catch (IllegalStateException ex) {
            return ConfigLoader.load();
        }
    }
}
