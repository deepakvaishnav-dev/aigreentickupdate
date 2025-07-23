
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import authReducer from './../authSlice'
import dashboardReducer from './../dashboardSlice'
import templateReducer from './../templateSlice'
import messageReducer from './../messageSlice'
import tagsReducer from './../tagsSlice'
import reportsReducer from './../reportsSlice'
export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard : dashboardReducer,
    templates : templateReducer,
    messages : messageReducer,
    tags : tagsReducer,
    reports : reportsReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
