export async function onRequestGet(context) {
  const provider = context.params.provider;
  const redirectUrls = {
    github: `https://github.com/login/oauth/authorize?client_id=${context.env.GITHUB_CLIENT_ID}&scope=user:email`,
    google: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${context.env.GOOGLE_CLIENT_ID}&response_type=code&scope=email+profile&redirect_uri=${encodeURIComponent(context.env.OAUTH_REDIRECT_URL)}`,
  };

  const url = redirectUrls[provider];
  if (!url) {
    return new Response(JSON.stringify({ error: 'Unsupported provider' }), {
      status: 400, headers: { 'Content-Type': 'application/json' }
    });
  }

  return Response.redirect(url, 302);
}
