import { describe, it, expect } from 'vitest';
import { validateTitle, countRemaining } from './utils.js';

describe('validateTitle', () => {
  it('báo lỗi khi rỗng', () => {
    expect(validateTitle('   ')).toBe('Vui lòng nhập nội dung');
  });
  it('báo lỗi khi quá dài', () => {
    expect(validateTitle('a'.repeat(101))).toBe('Tối đa 100 ký tự');
  });
  it('hợp lệ thì trả về null', () => {
    expect(validateTitle('Đi chợ')).toBeNull();
  });
});

describe('countRemaining', () => {
  it('đếm số việc chưa xong', () => {
    const todos = [{ done: true }, { done: false }, { done: false }];
    expect(countRemaining(todos)).toBe(2);
  });
});
