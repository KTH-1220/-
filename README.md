# 연금 코파일럿 위험자산 한도 점검 MVP

프로젝트관리론 2026학년도 2학기 과제. 원본 연금 코파일럿의 계산과 설명 분리를 브라우저에서 실행되는 계좌 점검 시나리오로 구성했다. [원본 팀 프로젝트](https://github.com/jyleo2k2/KDA-securities)

## 실행

압축을 풀고 index.html을 브라우저에서 연다. IRP 75% 예시에서 ‘내 결과 설명’을 클릭해 50만원 조정의 근거를 확인한다. ‘조정 예시 적용’을 누르면 70%로 다시 계산한다. 이후 연금저축 75% 예시와 비교할 수 있다.

## 과제 문서

[01 헌장](01_charter.md) · [02 사용자](02_user.md) · [03 요구사항](03_requirements.md) · [04 범위](04_requirements_mvp.md) · [05 계획](05_plan.md) · [06 설계](06_design.md) · [07 검증](07_check.md)

## 배포와 시연

과제용 공개 저장소의 루트에 이 소스를 올리고 GitHub Settings의 Pages에서 Deploy from a branch, main, /(root)를 선택한다. GitHub가 표시한 URL을 비로그인 브라우저에서 열어 07 문서의 대표 사례를 실행한다. [GitHub Pages 공식 설명](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

시연 순서는 IRP 75% 초과(0~10초), 챗봇의 50만원 조정 근거(10~22초), 조정 적용과 70% 재판정(22~34초), 연금저축펀드의 75% 비교(34~45초), 판정 근거(45~52초)다.