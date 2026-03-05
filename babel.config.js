module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            // Bu satırın en sonda olduğundan emin ol
            'react-native-reanimated/plugin',
        ],
    };
};