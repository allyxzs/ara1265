.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara1265 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara1265 demo
grafico:
	./bin/ara1265 grafico assets/grafico.svg
serve:
	./bin/ara1265 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara1265 grafico /tmp/ara1265-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1265-grafico-check.svg
	./bin/ara1265 demo > /dev/null
	./bin/ara1265 analyze exemplo/equipes.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
