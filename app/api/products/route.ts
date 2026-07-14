import { SITE_CONFIG } from "../../config";

export const runtime = "edge";

export async function GET() {
  const endpoint = `${SITE_CONFIG.commerce.baseUrl}${SITE_CONFIG.commerce.productsEndpoint}`;

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`WooCommerce respondió ${response.status}`);
    }

    const products = await response.json();
    return Response.json(products, {
      headers: {
        "Cache-Control": `public, max-age=60, s-maxage=${SITE_CONFIG.commerce.cacheMinutes * 60}, stale-while-revalidate=3600`,
      },
    });
  } catch {
    return Response.json(
      { message: SITE_CONFIG.messages.error },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
