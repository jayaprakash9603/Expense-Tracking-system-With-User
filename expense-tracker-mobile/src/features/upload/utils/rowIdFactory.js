export function createRowIdFactory(prefix) {
  let rowSequence = 0;
  return function nextRowId() {
    rowSequence += 1;
    return `${prefix}-${rowSequence}`;
  };
}
