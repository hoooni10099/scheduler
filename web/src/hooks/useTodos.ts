import type { TodoDoc } from "@schedule-app/shared";
import { useAuth } from "../context/useAuth";
import { useAppData } from "../context/useAppData";
import {
  createTodo,
  deleteTodo,
  setTodoDone,
  type TodoInput,
  updateTodo,
} from "../data/todosRepo";

const DEFAULT_BLOCK_MINUTES = 60;

export function useTodos() {
  const { todos } = useAppData();
  const { user } = useAuth();
  const uid = user?.uid;

  function requireUid(): string {
    if (!uid) throw new Error("not signed in");
    return uid;
  }

  async function addTodo(input: TodoInput): Promise<string> {
    return createTodo(requireUid(), input);
  }

  async function editTodo(todoId: string, patch: Partial<TodoInput>): Promise<void> {
    await updateTodo(requireUid(), todoId, patch);
  }

  async function toggleDone(todoId: string, done: boolean): Promise<void> {
    await setTodoDone(requireUid(), todoId, done);
  }

  async function removeTodo(todoId: string): Promise<void> {
    await deleteTodo(requireUid(), todoId);
  }

  /** BLOCK-01/06: time-block a todo onto the calendar, at a time or via "시간 정하기". */
  async function scheduleOnCalendar(todoId: string, start: Date, durationMinutes = DEFAULT_BLOCK_MINUTES) {
    const end = new Date(start.getTime() + durationMinutes * 60_000);
    await updateTodo(requireUid(), todoId, { scheduledStart: start, scheduledEnd: end });
  }

  /** BLOCK-04: drag the chip to a new time, keeping its current duration. */
  async function moveScheduled(todo: TodoDoc, newStart: Date): Promise<void> {
    const durationMs =
      todo.scheduledStart && todo.scheduledEnd
        ? todo.scheduledEnd.getTime() - todo.scheduledStart.getTime()
        : DEFAULT_BLOCK_MINUTES * 60_000;
    await updateTodo(requireUid(), todo.id, {
      scheduledStart: newStart,
      scheduledEnd: new Date(newStart.getTime() + durationMs),
    });
  }

  /** BLOCK-04: drag the chip's bottom edge to resize (15-minute snapping is applied by the caller). */
  async function resizeScheduled(todoId: string, newEnd: Date): Promise<void> {
    await updateTodo(requireUid(), todoId, { scheduledEnd: newEnd });
  }

  /** BLOCK-04: "배치 해제" — remove the time block but keep the todo and its due date. */
  async function unschedule(todoId: string): Promise<void> {
    await updateTodo(requireUid(), todoId, { scheduledStart: null, scheduledEnd: null });
  }

  /** BLOCK-02: dropped on a month-view day cell — due date only, no time block. */
  async function setDueDateOnly(todoId: string, dueDate: string): Promise<void> {
    await updateTodo(requireUid(), todoId, { dueDate, scheduledStart: null, scheduledEnd: null });
  }

  /** Removes a due-date-only calendar placement (BLOCK-02's "x") — clears the due date entirely. */
  async function clearDueDate(todoId: string): Promise<void> {
    await updateTodo(requireUid(), todoId, { dueDate: null });
  }

  return {
    todos,
    addTodo,
    editTodo,
    toggleDone,
    removeTodo,
    scheduleOnCalendar,
    moveScheduled,
    resizeScheduled,
    unschedule,
    setDueDateOnly,
    clearDueDate,
  };
}
