export async function getTawktoHash(email) {
  return fetch("/api/tawkto-hash", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email,
    }),
  })
    .then((response) =>
      response.ok
        ? response.json()
        : Promise.reject(
            new Error(`Tawk.to hash request failed [${response.status}]`),
          ),
    )
    .catch((error) => {
      console.error("Failed to fetch Tawk.to hash", error);
      return null;
    });
}

export function setTawktoAttributes({ name, email }) {
  if (email && name && typeof window.Tawk_API?.setAttributes === "function") {
    getTawktoHash(email).then((data) => {
      window.Tawk_API.setAttributes({
        name: name,
        email: email,
        hash: data?.hash,
      });
      return true;
    });
  }
}
