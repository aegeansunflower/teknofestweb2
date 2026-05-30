const BASE_URL = "http://localhost:8000/api";

export async function fetchSurveys() {
  try {
    const res = await fetch(`${BASE_URL}/surveys/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 0 } // Disable caching to get fresh vote counts
    });
    if (!res.ok) throw new Error("API hatası oluştu.");
    return await res.json();
  } catch (error) {
    console.error("Anketler çekilemedi:", error);
    throw error;
  }
}

export async function submitVote(surveyId, choiceIds) {
  try {
    const res = await fetch(`${BASE_URL}/surveys/${surveyId}/vote/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ choice_ids: choiceIds }),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Oylama başarısız oldu.");
    }
    return await res.json();
  } catch (error) {
    console.error("Oy gönderilemedi:", error);
    throw error;
  }
}
