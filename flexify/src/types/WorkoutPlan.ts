export interface Exercise {
    id: string;
    name: string;
    instructions: string;
    sets: number;
    reps: number;
    weight: number;
}

export interface Workout {
    id: string;
    userId: string;
    workoutName: string;
    description: string;
    exercises: Exercise[];
    isEditable: boolean;
}
