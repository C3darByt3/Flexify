import React from "react";
import {TouchableOpacity, View} from "react-native";
import {router} from "expo-router";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import BackArrowSvg from "./BackArrowSvg";


const BackButton = () => {
    const routinePlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const updateRoutinePlans = useWorkoutPlansStore((state) => state.updateUserWorkoutPlan);

    const toggleIsEditable = () => {
        //find the routine plan that is editable and falsify the isEditable property.
        let routinePlan = Object.values(routinePlans).find((routinePlan) => routinePlan.isEditable);
        if (routinePlan) {
            routinePlan.isEditable = false;
            updateRoutinePlans(routinePlan.id, routinePlan);
        }
    }

    const onBackBtnPress = () => {
        toggleIsEditable();
        router.back();
    };
    return (
        <View>
            <TouchableOpacity
                style={styles.backButton}
                onPress={onBackBtnPress}
            >
                <BackArrowSvg/>
            </TouchableOpacity>
        </View>
    );
};

//TODO: Edit CSS later.
const styles = {
    backButton: {
        width: 40,
        height: 40,
    },
    buttonContainer: {
        width: "100%",
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
};

export default BackButton;
