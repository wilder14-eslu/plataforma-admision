"""Evalúa el pronóstico de lib/stats.ts con estudiantes SIMULADOS.

Cada estudiante simulado mejora con un ritmo propio y rinde de 4 a 12 simulacros.
Se pronostica un examen final de 80 preguntas y se compara con dos reglas simples.
Uso: python docs/evaluar_pronostico.py
"""
import math
import random

TOTAL = 80


def logistic(z):
    return 1 / (1 + math.exp(-z))


def forecast(tests):
    """Regresión lineal bayesiana sobre el logit de aciertos. Devuelve media e intervalo del 80 %."""
    a11, a12, a22, c1, c2 = 1 / 4, 0.0, 1 / 0.0144, 0.0, 0.0
    for i, (n, k) in enumerate(tests):
        y = math.log((k + 0.5) / (n - k + 0.5))
        w = 1 / (1 / (k + 0.5) + 1 / (n - k + 0.5) + 0.04)
        t = i - len(tests)
        a11, a12, a22 = a11 + w, a12 + w * t, a22 + w * t * t
        c1, c2 = c1 + w * y, c2 + w * t * y
    det = a11 * a22 - a12**2
    mu = (a22 * c1 - a12 * c2) / det
    p = logistic(mu)
    sd = math.sqrt(a22 / det + 0.04 + 1 / (TOTAL * p * (1 - p)))
    return p, logistic(mu - 1.28 * sd), logistic(mu + 1.28 * sd)


def take_test(rng, n, ability):
    p = logistic(ability + rng.gauss(0, 0.2))
    return n, sum(rng.random() < p for _ in range(n))


def main(students=20000, seed=18):
    rng = random.Random(seed)
    inside, errors = 0, {"Pronóstico": 0.0, "Último simulacro": 0.0, "Promedio de todos": 0.0}
    for _ in range(students):
        start, growth, m = rng.gauss(-0.3, 0.6), rng.gauss(0.08, 0.08), rng.randint(4, 12)
        tests = [take_test(rng, rng.choice([10, 20, 40, 80]), start + growth * i) for i in range(m)]
        real = take_test(rng, TOTAL, start + growth * m)[1] / TOTAL
        p, low, high = forecast(tests)
        inside += low <= real <= high
        rates = [k / n for n, k in tests]
        for name, guess in zip(errors, (p, rates[-1], sum(rates) / m)):
            errors[name] += abs(guess - real)
    print(f"Estudiantes simulados: {students}")
    print(f"Cobertura del intervalo del 80 %: {inside / students:.1%}")
    for name, value in errors.items():
        print(f"Error medio, {name}: {100 * value / students:.1f} puntos porcentuales")


if __name__ == "__main__":
    main()
