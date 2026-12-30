export function adminRecords(result, keys = []) {
  const containers = [result, result?.data, result?.result, result?.resumen];
  for (const container of containers) {
    if (Array.isArray(container)) return container;
    for (const key of keys) {
      if (Array.isArray(container?.[key])) return container[key];
    }
  }
  return [];
}

export function displayValue(...values) {
  const value = values.find((candidate) => candidate !== undefined && candidate !== null && candidate !== '');
  return typeof value === 'object' ? '' : String(value ?? '');
}
