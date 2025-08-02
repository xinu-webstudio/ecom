declare module 'lodash' {
  export function isArray(value: any): value is any[];
  export function merge(target: any, ...sources: any[]): any;
  // Add other lodash functions as needed
}
