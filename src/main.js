import iziToast from 'izitoast';
import 'izitoast/dist/css/iziToast.min.css';

import { getImagesByQuery } from './js/pixabay-api';
import {
  clearGallery,
  createGallery,
  hideLoadMoreButton,
  hideLoader,
  showLoadMoreButton,
  showLoader,
} from './js/render-functions';

const searchForm = document.querySelector('.form');
const loadMoreButton = document.querySelector('.js-load-more');

let currentQuery = '';
let currentPage = 1;
let totalHitsAvailable = 0;
let loadedHits = 0;

searchForm?.addEventListener('submit', handleSearchSubmit);
loadMoreButton?.addEventListener('click', handleLoadMore);

async function handleSearchSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const query = formData.get('search-text')?.trim();

  if (!query) {
    iziToast.warning({
      message: 'Please enter a search query before submitting.',
      timeout: 3000,
      position: 'topRight',
    });
    return;
  }

  currentQuery = query;
  currentPage = 1;
  totalHitsAvailable = 0;
  loadedHits = 0;

  clearGallery();
  hideLoadMoreButton();

  await fetchAndRenderImages({ formElement: event.target });
}

async function handleLoadMore() {
  await fetchAndRenderImages({ isLoadMore: true });
}

async function fetchAndRenderImages({ isLoadMore = false, formElement } = {}) {
  showLoader();

  try {
    const { hits = [], totalHits = 0 } = await getImagesByQuery(
      currentQuery,
      currentPage
    );

    if (!hits.length) {
      iziToast.info({
        message:
          'Sorry, there are no images matching your search query. Please try again!',
        timeout: 4000,
        position: 'topRight',
      });
      hideLoadMoreButton();
      return;
    }

    totalHitsAvailable = totalHits;

    createGallery(hits);
    loadedHits += hits.length;

    if (isLoadMore) {
      smoothScrollGallery();
    }

    if (loadedHits >= totalHitsAvailable) {
      hideLoadMoreButton();
      notifyEndOfResults();
    } else {
      currentPage += 1;
      showLoadMoreButton();
    }
  } catch (error) {
    iziToast.error({
      message: 'Something went wrong. Please try again later.',
      timeout: 4000,
      position: 'topRight',
    });
  } finally {
    hideLoader();
    if (!isLoadMore) {
      formElement?.reset();
    }
  }
}

function smoothScrollGallery() {
  const firstGalleryItem = document.querySelector('.gallery li');

  if (!firstGalleryItem) {
    return;
  }

  const { height } = firstGalleryItem.getBoundingClientRect();

  window.scrollBy({
    top: height * 2,
    behavior: 'smooth',
  });
}

function notifyEndOfResults() {
  iziToast.info({
    message: "We're sorry, but you've reached the end of search results.",
    timeout: 4000,
    position: 'topRight',
  });
}
