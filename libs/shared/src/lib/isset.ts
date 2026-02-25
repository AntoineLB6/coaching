export function isset<T>(elem: T): elem is Exclude<T, null | undefined> {
    if (typeof elem === 'undefined') return false;
    if (elem === null) return false;
    if (typeof elem === 'number' && isNaN(elem)) return false;
    return true;
}
