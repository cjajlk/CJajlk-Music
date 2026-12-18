const SONGS_DATA_URL = 'data/songs.json';
const FEATURED_SLUG = 'ne-pars-pas';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeText(text) {
  return escapeHtml(text);
}

function buildPlatformBadges(platforms) {
  if (!platforms || typeof platforms !== 'object') {
    return '';
  }

  return Object.entries(platforms)
    .filter(([, value]) => value)
    .map(([key, value]) => `<span class="platform-badge">${key}</span>`)
    .join('');
}

function createReviewCard(review) {
  return `
    <article class="review-card">
      <h3>${safeText(review.displayName)}</h3>
      <p class="review-badge">Démonstration</p>
      <p>${safeText(review.comment)}</p>
      <p><strong>Note :</strong> ${Number(review.rating) || 0}/5</p>
    </article>
  `;
}

function createTrackCard(track) {
  return `
    <article class="card">
      <h3>${safeText(track.title)}</h3>
      <p>${safeText(track.descriptionShort)}</p>
      <p><strong>Statut :</strong> ${safeText(track.status)}</p>
      <p><strong>Album :</strong> ${safeText(track.album || track.project || 'N/A')}</p>
    </article>
  `;
}

function fetchJson(url) {
  return fetch(url).then(response => {
    if (!response.ok) {
      throw new Error(`Impossible de charger ${url}`);
    }
    return response.json();
  });
}

function initPurchaseToggle() {
  const toggle = document.getElementById('purchaseToggle');
  const explanation = document.getElementById('purchaseExplanation');

  if (!toggle || !explanation) {
    return;
  }

  toggle.addEventListener('click', () => {
    const isOpen = explanation.classList.toggle('hidden');
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  toggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle.click();
    }
  });
}

function initIndex() {
  fetchJson(SONGS_DATA_URL+'?v=refonte1').then(songs=>{
    const released=songs.filter(ReleasePolicy.validRelease).sort(ReleasePolicy.byRelease);
    const featured=released.find(t=>t.slug===FEATURED_SLUG && t.cover && t.audioPreview) || released.find(t=>t.cover && t.audioPreview);
    if(featured){
      const f=featured;
      document.getElementById('featuredSpotlight').innerHTML=`<img src="${safeText(f.cover)}" alt="Pochette de ${safeText(f.title)}" loading="lazy" decoding="async">
      <div class="spotlight-info"><p class="section-pretitle">Single · ${safeText(f.releaseYear)}</p><h2>${safeText(f.title)}</h2><p class="track-subtitle">${safeText(f.artist||'CJajlk Music')}</p>
      <p>${safeText(f.descriptionShort||'')}</p><p id="featuredPreviewLabel">Écouter l’extrait</p><audio id="featuredPreview" aria-labelledby="featuredPreviewLabel" controls preload="none" controlslist="nodownload" src="${safeText(f.audioPreview)}"></audio>
      <p id="featuredPreviewError" role="status" hidden>L’extrait ne se charge pas. Réessayez.</p><div class="hero-actions"><a class="btn btn-primary" href="titres/${safeText(f.slug)}/">Découvrir le titre</a><a href="${safeText(f.publicRelease.url)}" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">Écouter sur YouTube Music ↗</a></div></div>`;
      const preview=document.getElementById('featuredPreview'),error=document.getElementById('featuredPreviewError');
      preview.addEventListener('timeupdate',()=>{if(preview.currentTime>=(Number(f.previewDuration)||45)){preview.pause();preview.currentTime=0;}});
      preview.addEventListener('ended',()=>{preview.currentTime=0;});
      preview.addEventListener('error',()=>{error.hidden=false;});
      preview.addEventListener('playing',()=>{error.hidden=true;});
      document.getElementById('featuredSection').hidden=false;
    }
    document.getElementById('latestReleases').innerHTML=released.slice(0,6).map(t=>
      `<li class="stream-row"><div><h3>${safeText(t.title)}</h3><p>Single · ${safeText(t.releaseYear)}</p></div><a href="${safeText(t.publicRelease.url)}" target="_blank" rel="noopener noreferrer">Écouter ↗</a></li>`).join('');
  }).catch(()=>{document.getElementById('latestReleases').innerHTML='<li>Retrouvez les sorties dans le catalogue.</li>';});
}
function initContact() {
  fetchJson(SONGS_DATA_URL + "?v=refonte1")
    .then(allSongs => {
      const songs = allSongs.filter(ReleasePolicy.validRelease);
      const selectTrack = document.getElementById('selectTrack');
      const purchasableTracks = songs.filter(ReleasePolicy.canPurchase);
      selectTrack.innerHTML += purchasableTracks
        .map(track => `<option value="${safeText(track.slug)}">${safeText(track.title)}</option>`)
        .join('');

      const requestedSlug = new URLSearchParams(location.search).get('titre');
      if (purchasableTracks.some(track => track.slug === requestedSlug)) selectTrack.value = requestedSlug;

      const emailRequest = document.getElementById('emailRequest');
      const reviewTrack = document.getElementById('reviewTrack');
      const reviewNickname = document.getElementById('reviewNickname');
      const reviewRating = document.getElementById('reviewRating');
      const reviewComment = document.getElementById('reviewComment');
      const sendReviewEmail = document.getElementById('sendReviewEmail');

      reviewTrack.innerHTML += songs
        .map(track => `<option value="${safeText(track.slug)}">${safeText(track.title)}</option>`)
        .join('');

      const requestedReview = new URLSearchParams(location.search).get('avis');
      if (songs.some(track => track.slug === requestedReview)) reviewTrack.value = requestedReview;

      function updateEmailButton() {
        const currentTrack = purchasableTracks.find(song => song.slug === selectTrack.value);
        emailRequest.disabled = !currentTrack;
        emailRequest.classList.toggle('disabled', !currentTrack);
      }

      selectTrack.addEventListener('change', updateEmailButton);
      updateEmailButton();

      emailRequest.addEventListener('click', () => {
        const currentTrack = purchasableTracks.find(song => song.slug === selectTrack.value);
        if (!currentTrack) {
          return;
        }

        const subject = `Demande d’achat — ${currentTrack.title}`;
        const body = `Bonjour,\r\n\r\nJe souhaite obtenir des informations sur l'achat du titre : ${currentTrack.title}.\r\n\r\nMerci.\r\n`;
        const mailto = `mailto:cjajlk78@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailto;
      });

      if (sendReviewEmail) {
        sendReviewEmail.addEventListener('click', () => {
          const selectedTrack = songs.find(song => song.slug === reviewTrack.value);
          if (!selectedTrack) {
            alert('Veuillez sélectionner un titre pour votre avis.');
            return;
          }
          if (!reviewNickname.value.trim() || !reviewRating.value || !reviewComment.value.trim()) {
            alert('Merci de renseigner votre pseudonyme, votre note et votre commentaire.');
            return;
          }

          const subject = `Avis à valider — ${selectedTrack.title}`;
          const body = `Titre : ${selectedTrack.title}\r\nPseudonyme : ${reviewNickname.value.trim()}\r\nNote : ${reviewRating.value}/5\r\nCommentaire : ${reviewComment.value.trim()}\r\n\r\nVotre avis sera vérifié avant publication.`;
          const mailto = `mailto:cjajlk78@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          window.location.href = mailto;
        });
      }
    })
    .catch(() => {
      const selectTrack = document.getElementById('selectTrack');
      selectTrack.innerHTML = '<option>Aucun titre disponible</option>';
    });
}

function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function initPage() {
  initNavigation();
  initPurchaseToggle();
  if (document.body.classList.contains('index-page') && document.getElementById('latestReleases')) {
    initIndex();
  }
  if (document.body.classList.contains('contact-page')) {
    initContact();
  }
}

document.addEventListener('DOMContentLoaded', initPage);

