// Các hàm "thuần" (pure function) => dễ viết unit test

export function validateTitle(title) {
  const value = (title || '').trim();
  if (!value) return 'Vui lòng nhập nội dung';
  if (value.length > 100) return 'Tối đa 100 ký tự';
  return null; // null = hợp lệ
}

export function countRemaining(todos) {
  return todos.filter((t) => !t.done).length;
}
