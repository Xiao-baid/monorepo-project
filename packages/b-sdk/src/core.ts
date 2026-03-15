export interface DataOptions {
  id?: string;
  timestamp?: number;
  type: string;
  payload: any;
}

export class SDKCore {
  private options: Record<string, any>;

  constructor(options = {}) {
    this.options = { ...options };
  }

  init(): void {
    console.log('SDK初始化完成', this.options);
  }

  processData(data: DataOptions): DataOptions {
    return {
      ...data,
      timestamp: Date.now(),
      id: `data-${Date.now()}`
    };
  }
}