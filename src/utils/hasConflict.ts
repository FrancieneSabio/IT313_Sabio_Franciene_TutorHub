import { TutorSession } from '@/types/tutoring';

function toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

export function hasConflict(
    candidate: TutorSession,
    bookedSessions: TutorSession[]
): TutorSession | null {
    const candidateStart = toMinutes(candidate.start_time);
    const candidateEnd= toMinutes(candidate.end_time);

    for (const booked of bookedSessions) {
        if (booked.id === candidate.id) continue;
        if (booked.day !== candidate.day) continue;

    const bookedStart = toMinutes(booked.start_time);
    const bookedEnd = toMinutes(booked.end_time);

        if (candidateStart < bookedEnd && candidateEnd > bookedStart) {
            return booked;
        }
    }
    return null;                            

}