type ServiceFactory<T = unknown> = () => T

class ServiceRegistry {
  private readonly factories = new Map<string, ServiceFactory>()
  private readonly instances = new Map<string, unknown>()

  register<T>(key: string, factory: ServiceFactory<T>): void {
    this.factories.set(key, factory)
    this.instances.delete(key)
  }

  get<T>(key: string): T {
    if (this.instances.has(key)) {
      return this.instances.get(key) as T
    }

    const factory = this.factories.get(key)
    if (!factory) {
      throw new Error(`Service "${key}" is not registered`)
    }

    const instance = factory() as T
    this.instances.set(key, instance)
    return instance
  }

  has(key: string): boolean {
    return this.factories.has(key)
  }
}

export const serviceProvider = new ServiceRegistry()
