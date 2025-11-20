import { ref } from 'vue';

export const authReloadKey = ref(0);

export const triggerAuthUpdate = () => {
    authReloadKey.value++; 
};

export const getAuthData = () => {
    const storedAuth = localStorage.getItem('authData');

    if (storedAuth) {
        try {
            return JSON.parse(storedAuth);
        } catch (e) {
            localStorage.removeItem('authData');
            return null;
        }
    }
    return null;
};

export const setAuthData = (authDataObject) => {
    if (authDataObject) {
        localStorage.setItem('authData', JSON.stringify(authDataObject));
    } else {
        localStorage.removeItem('authData');
    }
    triggerAuthUpdate();
};

export const clearAuthData = () => {
    localStorage.removeItem('authData');
    triggerAuthUpdate(); 
};