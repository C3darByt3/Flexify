import {create} from "zustand";
import {createAccountSlice} from "@/utils/AccountStore";
import {createProfileSlice} from "@/utils/profileStore";

//creating root store for the users profile and account data

export const useUserBoundStore = create((set) => ({
    ...createAccountSlice(set),
    ...createProfileSlice(set),
}));