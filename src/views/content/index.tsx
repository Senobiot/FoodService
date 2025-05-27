import React, { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';

import { EXCLUDED_ROUTES } from '~/constants';
import { NavigationConfig } from '~/types';

import { RouteGuard } from './guard';

const CategoryPage = lazy(() => import('./category'));
const RecieptPage = lazy(() => import('./reciept'));
const HomePage = lazy(() => import('./home'));
const NewRecipePage = lazy(() => import('./newRecipe'));
const ErrorPage = lazy(() => import('./404'));

export const ContentViews: React.FC<{ navigationConfig: NavigationConfig }> = ({
    navigationConfig,
}) => (
    <Suspense fallback={<div>Загрузка...</div>}>
        <RouteGuard navigationConfig={navigationConfig}>
            <Routes>
                <Route path='/' element={<HomePage navigationConfig={navigationConfig} />} />
                <Route path={`/${EXCLUDED_ROUTES.newRecipe}`} element={<NewRecipePage />} />
                <Route
                    path=':category/:subcategory/:id'
                    element={<RecieptPage navigationConfig={navigationConfig} />}
                />
                <Route
                    path='/:category/:subcategory?'
                    element={<CategoryPage navigationConfig={navigationConfig} />}
                />
                <Route path='/not-found' element={<ErrorPage />} />
            </Routes>
        </RouteGuard>
    </Suspense>
);
