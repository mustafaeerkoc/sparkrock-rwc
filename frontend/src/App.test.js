import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("axios", () => ({
  get: jest.fn(() => Promis.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} }))
}));

describe("Analytics Dashboard", () => {
  test("renders without crashing", () => {
    render(<App />);
    expect(true).toBe(true);
  });
  
  test("renders dashboard title", () => {
    render(<App />);
    const titleElement = screen.getByText(/Analytics Dashboard/i);
    expect(titleElement).toBeInTheDocument();
  });
});
