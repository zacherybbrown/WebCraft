export class JavaString {
  private value: string;

  constructor(value: string) {
    this.value = value;
  }

  toString() {
    return this.value;
  }

  equals(other: unknown) {
    return other instanceof JavaString ? this.value === other.value : this.value === String(other);
  }

  static valueOf(value: unknown) {
    return new JavaString(String(value));
  }
}

export class JavaHashMap<K, V> {
  private map = new Map<K, V>();

  constructor(entries?: readonly (readonly [K, V])[] | null) {
    if (entries) {
      entries.forEach(([k, v]) => this.map.set(k, v));
    }
  }

  put(key: K, value: V) {
    this.map.set(key, value);
    return value;
  }

  get(key: K) {
    return this.map.get(key);
  }

  containsKey(key: K) {
    return this.map.has(key);
  }

  remove(key: K) {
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

export class JavaThread {
  private task: () => void;

  constructor(task: () => void) {
    this.task = task;
  }

  start() {
    Promise.resolve().then(this.task);
  }
}

export const JavaSystem = {
  currentTimeMillis: () => Date.now(),
  nanoTime: () => BigInt(Date.now()) * 1000000n,
  arraycopy<T>(src: T[], srcPos: number, dest: T[], destPos: number, length: number) {
    for (let i = 0; i < length; i++) {
      dest[destPos + i] = src[srcPos + i];
    }
  }
};

export function newJavaArray<T>(length: number, fill?: T) {
  const array = new Array<T>(length);
  if (fill !== undefined) {
    array.fill(fill);
  }
  return array;
}
