import Mutex from "./mutex";

type Key = string | number | symbol;

export default class KeyedMutex {
  private mutexes = new Map<Key, Mutex>();

  private acquire(key: Key): Mutex {
    let mutex = this.mutexes.get(key);

    if (!mutex) {
      mutex = new Mutex();
      this.mutexes.set(key, mutex);
    }

    return mutex;
  }

  async runExclusive<T>(key: Key, fn: () => Promise<T>): Promise<T> {
    const mutex = this.acquire(key);

    try {
      return await mutex.runExclusive(fn);
    } finally {
      if (mutex.isIdle()) {
        this.mutexes.delete(key);
      }
    }
  }
}
