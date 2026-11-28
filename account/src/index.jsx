import React from 'react';
import { Provider } from 'react-redux'
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from "react-router-dom";
import { MantineProvider } from "@mantine/core";
import setupStore from './redux-router/configureStore'
import "@fontsource/lato/400.css";
import "@fontsource/lato/400-italic.css";
import "@fontsource/lato/700.css";
import "@mantine/core/styles.css";
import "./App/App.css";
import { theme } from "./theme";
import App from "./App/App"


const store = setupStore(/* provide initial state if any */)



const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <Provider store={store}>
    <MantineProvider theme={theme}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MantineProvider>
  </Provider>
)
