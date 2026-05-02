test('should prevent duplicate processing', async () => {
  const result1 = await insertEvent('123', 'delivered');
  const result2 = await insertEvent('123', 'delivered');

  expect(result1).toBeTruthy();
  expect(result2).toBeFalsy();
});