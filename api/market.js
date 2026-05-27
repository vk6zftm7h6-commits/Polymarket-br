export default async function handler(
  req,
  res
) {
  try {
    const { slug } = req.query;

    const response = await fetch(
      `https://gamma-api.polymarket.com/events?slug=${slug}&limit=1`
    );

    const data =
      await response.json();

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      error: "Erro",
    });
  }
}
