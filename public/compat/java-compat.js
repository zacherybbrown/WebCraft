export class JavaString {
  constructor(value) {
    this.value = String(value);
  }

  toString() {
    return this.value;
  }

  equals(other) {
    return other instanceof JavaString ? this.value === other.value : this.value === String(other);
  }
}

export class JavaHashMap {
  constructor(entries = []) {
    this.map = new Map(entries);
  }

  put(key, value) {
    this.map.set(key, value);
    return value;
  }

  get(key) {
    return this.map.get(key);
  }

  containsKey(key) {
    return this.map.has(key);
  }

  remove(key) {
    const value = this.map.get(key);
    this.map.delete(key);
    return value;
  }

  keySet() {
    return Array.from(this.map.keys());
  }

  values() {
    return Array.from(this.map.values());
  }
}

export const JavaSystem = {
  currentTimeMillis: () => Date.now(),
  nanoTime: () => BigInt(Date.now()) * 1000000n,
  arraycopy(src, srcPos, dest, destPos, length) {
    for (let i = 0; i < length; i += 1) {
      dest[destPos + i] = src[srcPos + i];
    }
  }
};

export function newJavaArray(length, fill) {
  return fill === undefined ? new Array(length) : Array.from({ length }, () => fill);
}
