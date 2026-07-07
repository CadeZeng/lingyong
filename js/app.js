/* ============================================
   灵涌 MindSpring - 主应用入口
   ============================================ */

const Views = {
  home: HomeView,
  flashcard: FlashCardView,
  canvas: CanvasView,
  incubator: IncubatorView,
  dailyspark: DailySparkView,
  detail: DetailView,
  profile: ProfileView,
  boxes: BoxesView,
  boxdetail: BoxDetailView,
};

/**
 * 应用启动
 */
function bootstrap() {
  Router.init();

  // 首次进入：展示新用户引导页
  if (typeof OnboardingView !== 'undefined' &&
      state.data.userSettings &&
      !state.data.userSettings.onboardingCompleted) {
    OnboardingView.show();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
