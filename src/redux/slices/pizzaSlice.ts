import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import type { IPizza } from '../../interfaces'

export interface ParamsType {
    sortType: string,
    debouncedKeywords: string,
    activeCategory: number,
    currentPage: number
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8080';
const LIMIT = 4;

export const fetchPizzas = createAsyncThunk<IPizza[], ParamsType>(
  'pizza/fetchPizzasStatus',
  async (params) => {
    const {
        activeCategory,
        currentPage,
        sortType,
    } = params;

    const queryParams = new URLSearchParams();
    // queryParams.append('search', debouncedKeywords); // TODO: add search
    queryParams.append('limit', LIMIT.toString());
    queryParams.append('offset', ((currentPage - 1) * LIMIT).toString());
    if (activeCategory > 0) {
      queryParams.append('category', activeCategory.toString());
    }
    
    const { data } = await axios.get<IPizza[]>(
      `${API_BASE_URL}/api/pizzas?${queryParams.toString()}`
    );
    
    let sortedData = [...data];
    if (sortType === 'rating') {
      sortedData.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortType === 'price') {
      sortedData.sort((a, b) => a.price - b.price);
    } else if (sortType === 'title') {
      sortedData.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sortedData;
  }
)

interface PizzaState {
  items: IPizza[],
  status: 'loading' | 'success' | 'error' // Более конкретный тип
}

const initialState: PizzaState = {
  items: [],
  status: 'loading'
}

export const pizzaSlice = createSlice({
  name: 'pizza',
  initialState,
  reducers: {
    setItems: (state, action) => {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPizzas.pending, (state) => {
        state.status = 'loading';
        state.items = [];
      })
      .addCase(fetchPizzas.fulfilled, (state, action) => {
        state.status = 'success';
        state.items = action.payload;
      })
      .addCase(fetchPizzas.rejected, (state) => {
        state.status = 'error';
        state.items = [];
      });
  }
})

export const { setItems } = pizzaSlice.actions;
export default pizzaSlice.reducer;