// 项目A入口文件
import { SDKCore, formatDate, generateId } from '@monorepo/b-sdk';

// 初始化SDK
const sdk = new SDKCore({
  appId: 'app-a',
  debug: true
});

sdk.init();

// 使用SDK的工具函数
const today = formatDate(new Date());
console.log('今天日期:', today);

// 使用SDK的其他功能
const id = generateId();
console.log('生成的ID:', id);

// 处理数据
const result = sdk.processData({
  type: 'event',
  payload: {
    action: 'click',
    element: 'button'
  }
});

console.log('处理结果:', result);
