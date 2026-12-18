const base = process.env.VITE_API_URL || 'http://localhost:3001';
const courseId = `course-smoke-${crypto.randomUUID()}`;
const taskId = `task-smoke-${crypto.randomUUID()}`;
const now = new Date().toISOString();
let courseCreated = false;
let taskCreated = false;

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${path} failed: ${response.status}`);
  return response.status === 204 ? null : response.json();
}

try {
  const coursesBefore = await request('/courses');
  const tasksBefore = await request('/tasks');
  if (!Array.isArray(coursesBefore) || !Array.isArray(tasksBefore)) throw new Error('List endpoints must return arrays.');

  const course = await request('/courses', { method: 'POST', body: JSON.stringify({ id: courseId, ownerId: 'smoke-owner', name: 'Smoke test', code: 'TEST 999', instructor: 'Test', description: 'Temporary test record', createdAt: now, updatedAt: now }) });
  courseCreated = true;
  if (course.id !== courseId) throw new Error('JSON Server did not preserve the supplied course ID.');
  if ((await request(`/courses/${courseId}`)).code !== 'TEST 999') throw new Error('GET did not return the created course.');
  const editedCourse = await request(`/courses/${courseId}`, { method: 'PATCH', body: JSON.stringify({ name: 'Edited smoke course', instructor: 'Updated instructor', updatedAt: now }) });
  if (editedCourse.name !== 'Edited smoke course' || editedCourse.instructor !== 'Updated instructor') throw new Error('PATCH did not update the course.');

  const task = await request('/tasks', { method: 'POST', body: JSON.stringify({ id: taskId, ownerId: 'smoke-owner', title: 'Smoke test task', description: 'Temporary task', courseId, dueDate: '2026-12-31', priority: 'low', status: 'todo', createdAt: now, updatedAt: now }) });
  taskCreated = true;
  if (task.courseId !== courseId) throw new Error('Task relationship was not preserved.');
  if ((await request(`/tasks/${taskId}`)).title !== 'Smoke test task') throw new Error('GET did not return the created task.');
  const editedTask = await request(`/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ title: 'Edited smoke task', description: 'Updated detail', priority: 'high', updatedAt: now }) });
  if (editedTask.title !== 'Edited smoke task' || editedTask.description !== 'Updated detail' || editedTask.priority !== 'high' || editedTask.courseId !== courseId) throw new Error('PATCH did not update the task details consistently.');

  const updated = await request(`/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ status: 'completed', updatedAt: now }) });
  if (updated.status !== 'completed') throw new Error('PATCH did not update the task.');

  await request(`/tasks/${taskId}`, { method: 'DELETE' });
  taskCreated = false;
  await request(`/courses/${courseId}`, { method: 'DELETE' });
  courseCreated = false;

  const coursesAfter = await request('/courses');
  const tasksAfter = await request('/tasks');
  if (coursesAfter.length !== coursesBefore.length || tasksAfter.length !== tasksBefore.length) throw new Error('Temporary test records were not cleaned up.');
  if (coursesAfter.some(item => item.id === courseId) || tasksAfter.some(item => item.id === taskId)) throw new Error('Temporary records remain after deletion.');
  console.log('API smoke test passed: course/task GET, POST, PATCH, DELETE, status, relationships, stable IDs, cleanup.');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (taskCreated) await request(`/tasks/${taskId}`, { method: 'DELETE' }).catch(() => {});
  if (courseCreated) await request(`/courses/${courseId}`, { method: 'DELETE' }).catch(() => {});
}
