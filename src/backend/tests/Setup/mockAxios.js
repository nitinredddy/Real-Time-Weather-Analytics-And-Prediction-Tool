import axios from "axios";

jest.mock("axios");

// Pre-set default successful mock
axios.get.mockResolvedValue({
  data: {
    name: "Mock City",
    sys: { country: "MC" },
    main: {
      temp: 25,
      humidity: 60,
      pressure: 1010,
    },
  }
});

export default axios;