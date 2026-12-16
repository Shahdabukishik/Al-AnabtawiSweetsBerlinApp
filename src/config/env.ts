const apiUrl = process.env.EXPO_PUBLIC_API_URL;

export const env = {
  apiUrl: apiUrl && apiUrl.length > 0 ? apiUrl : "https://api.example.com",
};
