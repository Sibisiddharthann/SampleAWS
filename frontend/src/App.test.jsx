import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

jest.mock("./api", () => ({
  api: { get: jest.fn(() => Promise.resolve({ data: [] })) },
  setAuthToken: jest.fn(),
}));


test("renders header", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByText("Simple Blog")).toBeInTheDocument();
});
