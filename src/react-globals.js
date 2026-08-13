/**
 * Legacy bridge — page modules use global React / ReactDOM (createElement, createRoot, flushSync).
 * Must be imported before any ELM module that reads window.React.
 */
import React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';

window.React = React;
window.ReactDOM = {
  ...ReactDOM,
  ...ReactDOMClient,
};

export { React };
