interface User {
    id: string;
    email: string;
    username: string;
    full_name: string;
    password: string;
}

export const createAccountSlice = (set) => ({
    account: {
        id: "",
        username: "",
        name: "",
        email: "",
        password: "",
    },

    updateAccount: (user: Partial<User>) => set((state) => ({
        account: {
            ...state.account,
            ...user,
        }
    }))
})