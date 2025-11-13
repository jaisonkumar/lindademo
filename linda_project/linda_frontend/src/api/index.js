import axios from 'axios'; // or the CSS file you created above


const instance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
});

export default instance;
