// src/Models/focus.ts

/** FocusSession represents one completed focus session
 * uses typescript interface to define the structure of a session object
 */
export interface FocusSession {
    id: string; // unique id for each session
    taskName: string; // name of the task
    durationSeconds: number; // how long the session lasted in seconds
    startAt: number; // timestamp when session started
    endAt: number; // timestamp when session ended
}

// helper function to format seconds into minutes and seconds display
export function formatDuration(totalSeconds: number): string {

    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}
