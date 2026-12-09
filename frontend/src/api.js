// One helper for every call to the back end.
// It adds the JWT (if we have one) and turns error responses into exceptions.
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}
