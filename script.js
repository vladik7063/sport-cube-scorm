const slides = document.querySelector('.slides')

const SLIDES_COUNT = 7
const MAX_SCORE = 100
const PASS_SCORE = 85

let currentSlide = 1
let slidesScore = 0
let finished = false
let visitedSlides = new Set()


function init() {
  doLMSInitialize('')
  doLMSSetValue('cmi.core.score.raw', '0')
  doLMSSetValue('cmi.core.lesson_status', 'incomplete')
  doLMSCommit('')
}

window.onload = init


window.addEventListener('message', event => {
  if (!event.data) return

  if (event.data.message === 'next') {
    handleSlideComplete()
  }

  if (event.data.message === 'finish') {
    handleTestComplete(event.data.trueAnswers, event.data.questionsCount)
  }
})


function handleSlideComplete() {
  if (currentSlide >= SLIDES_COUNT) return

  if (!visitedSlides.has(currentSlide)) {
    visitedSlides.add(currentSlide)

    const slidePoints = Math.pow(2, currentSlide - 1)
    slidesScore += slidePoints

    doLMSSetValue('cmi.core.score.raw', String(slidesScore))
    doLMSCommit('')
  }

  currentSlide++
  slides.src = `resources/slides/0${currentSlide}/index.html`
}


function handleTestComplete(trueAnswers, questionsCount) {
  if (finished) return
  finished = true

  const testMaxScore = MAX_SCORE - slidesScore
  const testScore = Math.round(testMaxScore * (trueAnswers / questionsCount))
  const finalScore = slidesScore + testScore

  doLMSSetValue('cmi.core.score.raw', String(finalScore))

  if (finalScore >= PASS_SCORE) {
    doLMSSetValue('cmi.core.lesson_status', 'passed')
  } else {
    doLMSSetValue('cmi.core.lesson_status', 'failed')
  }

  doLMSCommit('')

  slides.contentWindow.postMessage({
    message: 'result',
    slidesScore,
    testScore,
    finalScore
  }, '*')

  doLMSFinish('')
}
