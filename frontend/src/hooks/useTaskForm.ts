import { useState } from 'react';

export const useTaskForm = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');

    const handleTitleChange = (val: string) => {
        setTitle(val);
        if (val.trim().length < 3) {
            setError('Title required, min 3 characters');
        } else {
            setError('');
        }
    };

    const handleDescriptionChange = (val: string) => {
        setDescription(val);
    };

    const validate = () => {
        if (title.trim().length < 3) {
            setError('Title required, min 3 characters');
            return false;
        }
        return true;
    };

    const reset = () => {
        setTitle('');
        setDescription('');
        setError('');
    };

    return {
        title,
        description,
        error,
        handleTitleChange,
        handleDescriptionChange,
        validate,
        reset
    };
};
