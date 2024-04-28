import {Redirect} from "expo-router";
import {useQueries} from "@tanstack/react-query";
import LoadingIndicator from "@/components/LoadingIndicator";
import supabaseClient from "@/supabase/supabase";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import React, {useEffect} from "react";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {Exercise} from "@/types/WorkoutPlan";
//fetching user data from the database
const fetchUser = async () => {
    const res = (await supabaseClient.auth.getSession()).data.session?.user;
    //console.log("user is: ", res);
    return !res ? null : res;
};

//creating root page, WIP
export default function AppPage() {

    //fetching user data from the global store
    const user = useUserBoundStore((state) => state.account);
    const setUser = useUserBoundStore((state) => state.updateAccount);
    const routinePlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const {addUserWorkoutPlan} = useWorkoutPlansStore((state) => state);

    //console.log('routines are :', routinePlans);

    //fetching user workout plans from the database
    const fetchUserWorkoutPlans = async () => {
        //console.log("fetching user workout plans");
        try {
            //console.log('user id is: ', user.id)
            const {data, error} = await supabaseClient
                .from("routine_plans")
                .select("*")
                .eq("user_id", user.id);

            //console.log("routines plan data is: ", data);
            return !data ? null : data;
        } catch (e) {
            console.log(e);
        }
    };

    const fetchExercise = async (routineKey: string): Promise<Exercise[]> => {
        try {
            const {data, error} = await supabaseClient
                .from("exercises")
                .select("*")
                .eq('routinekey', routineKey);
            //console.log('exercise data is: ', data, 'for routine key: ', routineKey);

            if (data && data.length > 0) {
                //iterating and returning exercise objects from data
                return data.map((exercise) => {
                    //console.log('current exercise is: ', exercise);
                    return {
                        id: exercise.id,
                        name: exercise.name,
                        instructions: exercise.instructions,
                        sets: exercise.sets,
                        reps: exercise.reps,
                        weight: exercise.weight,
                    }

                })
            }
            return [];
        } catch (e) {
            console.log(e);
            return [];
        }
    }

    //fetching user data and user workout plan data in parallel using react-query
    const [userQuery, userWorkoutPlanQuery] = useQueries({
        queries: [
            {
                queryKey: [user.id],
                queryFn: fetchUser,
            },
            {
                queryKey: [routinePlans],
                queryFn: fetchUserWorkoutPlans,
                enabled: !!user.id,
            },
        ],
    });

    //console.log('routines from supabase: ', userWorkoutPlanQuery.data);

    useEffect(() => {
        //console.log("running useEffect");
        //updating user data in the global store
        const updateUserData = async () => {
            try {
                if (userQuery.data) {

                    setUser({
                        ...user,
                        id: userQuery.data.id,
                        email: userQuery.data.email,
                        name: userQuery.data.user_metadata.full_name,
                    });

                }
            } catch (e) {
                console.log(e);
            }
        };

        const updateRoutinePlans = async () => {
            try {
                if (userWorkoutPlanQuery.data) {
                    console.log('adding to routines store');

                    const updatedWorkoutPlans = await Promise.all(
                        userWorkoutPlanQuery.data.map(async (routine) => {
                            const exercises: Exercise[] = await fetchExercise(routine.id);
                            return {
                                id: routine.id,
                                workoutName: routine.name,
                                userId: routine.user_id,
                                description: routine.description,
                                exercises: exercises,
                                isEditable: false,

                            }
                        })
                    )
                    addUserWorkoutPlan(updatedWorkoutPlans);
                }
            } catch (e) {
                console.log(e);
            }
        }
        const updateTables = async () => {
            await updateUserData();
            await updateRoutinePlans();
        }
        updateTables();
    }, [userQuery.data, userWorkoutPlanQuery.data]);

    if (userQuery.isLoading || userWorkoutPlanQuery.isLoading) return <LoadingIndicator/>;

    if (userQuery.data && userWorkoutPlanQuery.data && Object.keys(routinePlans).length > 0) {
        return <Redirect href={`/user/`}/>;
    }
}
