/* Only a confirmed public release is shown. Existing purchase approval stays separate. */
(function(root) {
  const validRelease = track => typeof track?.publicRelease?.url === 'string' &&
    /^https:\/\/music\.youtube\.com\/browse\/MPREb_[A-Za-z0-9_-]+$/.test(track.publicRelease.url);
  const canPurchase = track => validRelease(track) && track.status === 'available' && track.purchasable === true && !!track.audioPreview;
  const byRelease = (a,b) => a.publicRelease.order - b.publicRelease.order;
  const api = { validRelease, canPurchase, byRelease };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ReleasePolicy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
