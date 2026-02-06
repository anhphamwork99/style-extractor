// Background service worker for CSS Builder
// Handles extension lifecycle and messaging between popup and content scripts

console.log('CSS Builder: Background service worker initialized')

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
    console.log('CSS Builder: Extension installed')
})
