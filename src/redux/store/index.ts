
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import authReducer from './../authSlice'
import dashboardReducer from './../dashboardSlice'
import templateReducer from './../templateSlice'
export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard : dashboardReducer,
    template : templateReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
