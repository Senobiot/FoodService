import {
    Box,
    Button,
    FormControl,
    FormLabel,
    HStack,
    Input,
    NumberInput,
    NumberInputField,
    Textarea,
    VStack,
} from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { EXCLUDED_ROUTES, PAGE_TITLES } from '~/constants';
import { useBreadCrumbs } from '~/hooks';
import { useCreateRecipeMutation } from '~/redux';
import { NewRecipeProps } from '~/types';

type NewRecipeFormInputs = Omit<NewRecipeProps, 'categoriesIds'> & {
    categoriesInput: string;
};

type FormErrors = {
    title?: boolean;
    description?: boolean;
    categoriesInput?: boolean;
    time?: boolean;
    ingredients: { title?: boolean; count?: boolean }[];
    steps: { description?: boolean }[];
};

const NewRecipe: React.FC = () => {
    const navigate = useNavigate();
    const [createRecipe, { isLoading }] = useCreateRecipeMutation();
    const { setBreadCrumbs } = useBreadCrumbs();

    const [formData, setFormData] = useState<NewRecipeFormInputs>({
        title: '',
        description: '',
        time: '',
        portions: 1,
        image: '',
        steps: [{ stepNumber: 1, description: '', image: '' }],
        ingredients: [{ title: '', count: '', measureUnit: '' }],
        categoriesInput: '',
    });

    const [errors, setErrors] = useState<FormErrors>({
        ingredients: [{}],
        steps: [{}],
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: false }));
    };

    const handleNumberChange = (name: string, valueAsString: string) => {
        const valueAsNumber = Number(valueAsString);
        setFormData((prev) => ({
            ...prev,
            [name]: valueAsString === '' ? '' : valueAsNumber.toString(),
        }));
        setErrors((prev) => ({ ...prev, [name]: false }));
    };

    const handleIngredientChange = (
        index: number,
        field: 'title' | 'count' | 'measureUnit',
        value: string,
    ) => {
        setFormData((prev) => {
            const newIngredients = [...prev.ingredients];
            if (field === 'count') {
                newIngredients[index][field] = value === '' ? '' : Number(value);
            } else {
                newIngredients[index][field] = value;
            }
            return { ...prev, ingredients: newIngredients };
        });
        setErrors((prev) => ({
            ...prev,
            ingredients: prev.ingredients.map((err, i) =>
                i === index ? { ...err, [field]: false } : err,
            ),
        }));
    };

    const handleStepChange = (index: number, field: 'description', value: string) => {
        setFormData((prev) => {
            const newSteps = [...prev.steps];
            newSteps[index][field] = value;
            return { ...prev, steps: newSteps };
        });
        setErrors((prev) => ({
            ...prev,
            steps: prev.steps.map((err, i) => (i === index ? { ...err, [field]: false } : err)),
        }));
    };

    const handleStepImageChange = (index: number, file: File | null) => {
        setFormData((prev) => {
            const newSteps = [...prev.steps];
            newSteps[index].image = file ? URL.createObjectURL(file) : '';
            return { ...prev, steps: newSteps };
        });
    };

    const addIngredient = () => {
        setFormData((prev) => ({
            ...prev,
            ingredients: [...prev.ingredients, { title: '', count: '', measureUnit: '' }],
        }));
        setErrors((prev) => ({
            ...prev,
            ingredients: [...prev.ingredients, {}],
        }));
    };

    const removeIngredient = (index: number) => {
        if (formData.ingredients.length === 1) return;
        setFormData((prev) => ({
            ...prev,
            ingredients: prev.ingredients.filter((_, i) => i !== index),
        }));
        setErrors((prev) => ({
            ...prev,
            ingredients: prev.ingredients.filter((_, i) => i !== index),
        }));
    };

    const addStep = () => {
        setFormData((prev) => ({
            ...prev,
            steps: [
                ...prev.steps,
                { stepNumber: prev.steps.length + 1, description: '', image: '' },
            ],
        }));
        setErrors((prev) => ({
            ...prev,
            steps: [...prev.steps, {}],
        }));
    };

    const removeStep = (index: number) => {
        if (formData.steps.length === 1) return;
        setFormData((prev) => {
            const newSteps = prev.steps.filter((_, i) => i !== index);
            return {
                ...prev,
                steps: newSteps.map((step, i) => ({ ...step, stepNumber: i + 1 })),
            };
        });
        setErrors((prev) => ({
            ...prev,
            steps: prev.steps.filter((_, i) => i !== index),
        }));
    };

    const validate = (): boolean => {
        let valid = true;
        const newErrors: FormErrors = { ingredients: [], steps: [] };

        if (!formData.title.trim() || formData.title.length > 50) {
            newErrors.title = true;
            valid = false;
        }
        if (!formData.description.trim() || formData.description.length > 500) {
            newErrors.description = true;
            valid = false;
        }
        const cats = formData.categoriesInput
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s);
        if (cats.length < 3) {
            newErrors.categoriesInput = true;
            valid = false;
        }
        if (
            formData.time === '' ||
            isNaN(Number(formData.time)) ||
            Number(formData.time) <= 0 ||
            Number(formData.time) > 10000
        ) {
            newErrors.time = true;
            valid = false;
        }
        newErrors.ingredients = formData.ingredients.map((ing) => {
            const err: { title?: boolean; count?: boolean } = {};
            if (!ing.title.trim() || ing.title.length > 50) {
                err.title = true;
                valid = false;
            }
            if (ing.count === '' || isNaN(Number(ing.count)) || Number(ing.count) <= 0) {
                err.count = true;
                valid = false;
            }
            return err;
        });
        newErrors.steps = formData.steps.map((step) => {
            const err: { description?: boolean } = {};
            if (!step.description.trim() || step.description.length > 300) {
                err.description = true;
                valid = false;
            }
            return err;
        });

        setErrors(newErrors);
        return valid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        const preparedData: NewRecipeProps = {
            title: formData.title,
            description: formData.description,
            time: formData.time,
            portions: formData.portions,
            image: formData.image,
            steps: formData.steps,
            ingredients: formData.ingredients,
            categoriesIds: formData.categoriesInput
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s),
        };
        try {
            const result = await createRecipe(preparedData).unwrap();
            navigate(`/recipe/${result?.id || ''}`);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        setBreadCrumbs({
            category: { label: PAGE_TITLES.newRecipe, to: `/${EXCLUDED_ROUTES.newRecipe}` },
        });
    }, [setBreadCrumbs]);

    return (
        <Box maxW='800px' mx='auto' py={10} px={4}>
            <form onSubmit={handleSubmit}>
                <VStack spacing={6} align='stretch'>
                    <FormControl isRequired isInvalid={!!errors.title}>
                        <FormLabel>Название рецепта</FormLabel>
                        <Input
                            type='text'
                            name='title'
                            placeholder='Введите название рецепта'
                            value={formData.title}
                            onChange={handleInputChange}
                        />
                    </FormControl>

                    <FormControl isRequired isInvalid={!!errors.description}>
                        <FormLabel>Описание рецепта</FormLabel>
                        <Textarea
                            name='description'
                            placeholder='Введите описание рецепта'
                            value={formData.description}
                            onChange={handleInputChange}
                        />
                    </FormControl>

                    <FormControl isRequired isInvalid={!!errors.categoriesInput}>
                        <FormLabel>Категории рецепта (через запятую)</FormLabel>
                        <Input
                            type='text'
                            name='categoriesInput'
                            placeholder='например: Italian, Vegan, Dessert'
                            value={formData.categoriesInput}
                            onChange={handleInputChange}
                        />
                    </FormControl>

                    <FormControl isRequired isInvalid={!!errors.time}>
                        <FormLabel>Время приготовления</FormLabel>
                        <NumberInput
                            min={1}
                            max={10000}
                            value={formData.time}
                            onChange={(val) => handleNumberChange('time', val)}
                        >
                            <NumberInputField />
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Порции</FormLabel>
                        <Input
                            type='number'
                            name='portions'
                            value={formData.portions}
                            onChange={handleInputChange}
                        />
                    </FormControl>

                    <FormControl>
                        <FormLabel>Путь к картинке рецепта</FormLabel>
                        <Input
                            type='text'
                            name='image'
                            value={formData.image}
                            onChange={handleInputChange}
                        />
                    </FormControl>

                    <Box>
                        <FormLabel>Ингредиенты</FormLabel>
                        {formData.ingredients.map((ing, index) => (
                            <HStack key={index} spacing={4} mb={2}>
                                <FormControl
                                    isRequired
                                    isInvalid={!!errors.ingredients[index]?.title}
                                >
                                    <Input
                                        type='text'
                                        placeholder='Название ингредиента'
                                        value={ing.title}
                                        onChange={(e) =>
                                            handleIngredientChange(index, 'title', e.target.value)
                                        }
                                    />
                                </FormControl>
                                <FormControl
                                    isRequired
                                    isInvalid={!!errors.ingredients[index]?.count}
                                >
                                    <Input
                                        type='number'
                                        placeholder='Количество'
                                        value={ing.count === '' ? '' : ing.count}
                                        onChange={(e) =>
                                            handleIngredientChange(index, 'count', e.target.value)
                                        }
                                    />
                                </FormControl>
                                <FormControl>
                                    <Input
                                        type='text'
                                        placeholder='Единица измерения'
                                        value={ing.measureUnit}
                                        onChange={(e) =>
                                            handleIngredientChange(
                                                index,
                                                'measureUnit',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </FormControl>
                                <Button
                                    colorScheme='red'
                                    onClick={() => removeIngredient(index)}
                                    disabled={formData.ingredients.length === 1}
                                >
                                    Удалить
                                </Button>
                            </HStack>
                        ))}
                        <Button onClick={addIngredient}>Добавить ингредиент</Button>
                    </Box>

                    <Box>
                        <FormLabel>Шаги рецепта</FormLabel>
                        {formData.steps.map((step, index) => (
                            <Box key={index} borderWidth='1px' borderRadius='md' p={4} mb={4}>
                                <FormControl
                                    isRequired
                                    isInvalid={!!errors.steps[index]?.description}
                                >
                                    <FormLabel>Описание шага</FormLabel>
                                    <Textarea
                                        placeholder='Введите описание шага'
                                        value={step.description}
                                        onChange={(e) =>
                                            handleStepChange(index, 'description', e.target.value)
                                        }
                                    />
                                </FormControl>
                                <FormControl mt={2}>
                                    <FormLabel>Картинка (не обязательна)</FormLabel>
                                    <Input
                                        type='file'
                                        accept='image/*'
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                handleStepImageChange(index, e.target.files[0]);
                                            } else {
                                                handleStepImageChange(index, null);
                                            }
                                        }}
                                    />
                                </FormControl>
                                <Button
                                    colorScheme='red'
                                    mt={2}
                                    onClick={() => removeStep(index)}
                                    disabled={formData.steps.length === 1}
                                >
                                    Удалить шаг
                                </Button>
                            </Box>
                        ))}
                        <Button onClick={addStep}>Добавить шаг</Button>
                    </Box>

                    <Button type='submit' colorScheme='teal' isLoading={isLoading}>
                        Сохранить рецепт
                    </Button>
                </VStack>
            </form>
        </Box>
    );
};

export default NewRecipe;
