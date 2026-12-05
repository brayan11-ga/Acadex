// src/store/notificacionesSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../services/api';

export interface Notificacion {
  id_notificacion: number;
  titulo: string;
  detalles: string;
  fecha_envio: string;
  estado: boolean;
  tipo: string;
}

interface NotificacionesState {
  lista: Notificacion[];
  cargando: boolean;
  error: string | null;
  solicitudActual: string | null;
}

const initialState: NotificacionesState = {
  lista: [],
  cargando: false,
  error: null,
  solicitudActual: null,
};

export const obtenerNotificaciones = createAsyncThunk(
  'notificaciones/obtenerNotificaciones',
  async () => {
    const data = await apiFetch<Notificacion[]>('/notificaciones/');
    return data;
  }
);

export const notificacionesSlice = createSlice({
  name: 'notificaciones',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(obtenerNotificaciones.pending, (state, action) => {
        state.solicitudActual = action.meta.requestId;
        state.lista = [];
        state.cargando = true;
        state.error = null;
      })
      .addCase(obtenerNotificaciones.fulfilled, (state, action) => {
        if (state.solicitudActual !== action.meta.requestId) return;
        state.solicitudActual = null;
        state.cargando = false;
        state.lista = action.payload;
      })
      .addCase(obtenerNotificaciones.rejected, (state, action) => {
        if (state.solicitudActual !== action.meta.requestId) return;
        state.solicitudActual = null;
        state.cargando = false;
        state.error = action.error.message || 'Error al cargar notificaciones';
      });
  },
});

export default notificacionesSlice.reducer;