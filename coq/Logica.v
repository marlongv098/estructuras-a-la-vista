(* Demostraciones del anexo A.1. La página muestra estas mismas líneas.
   Cada línea de una demostración es un paso: ver scripts/coq.mjs. *)
Require Import Arith.
Require Import Lia.
Require Import Classical.

Definition par (n : nat) := exists k, n = 2 * k.
Definition impar (n : nat) := exists k, n = 2 * k + 1.

Fixpoint suma (n : nat) : nat :=
  match n with
  | 0 => 0
  | S k => suma k + S k
  end.

Fixpoint impares (n : nat) : nat :=
  match n with
  | 0 => 0
  | S k => impares k + (2 * k + 1)
  end.

Fixpoint nodos (h : nat) : nat :=
  match h with
  | 0 => 1
  | S k => 1 + 2 * nodos k
  end.

(* Teoría *)

Theorem y_conmuta : forall p q : Prop, p /\ q -> q /\ p.
Proof.
  intros p q H.
  destruct H as [Hp Hq].
  split.
  - exact Hq.
  - exact Hp.
Qed.

Theorem de_morgan_o : forall p q : Prop, ~ (p \/ q) <-> ~ p /\ ~ q.
Proof.
  intros p q.
  split.
  - intros H.
    split.
    + intros Hp.
      apply H.
      left.
      exact Hp.
    + intros Hq.
      apply H.
      right.
      exact Hq.
  - intros H Ho.
    destruct H as [Hnp Hnq].
    destruct Ho as [Hp | Hq].
    + apply Hnp.
      exact Hp.
    + apply Hnq.
      exact Hq.
Qed.

Theorem de_morgan_y : forall p q : Prop, ~ (p /\ q) -> ~ p \/ ~ q.
Proof.
  intros p q H.
  destruct (classic p) as [Hp | Hnp].
  - right.
    intros Hq.
    apply H.
    split.
    + exact Hp.
    + exact Hq.
  - left.
    exact Hnp.
Qed.

Theorem suma_pares : forall a b : nat, par a -> par b -> par (a + b).
Proof.
  intros a b Ha Hb.
  destruct Ha as [k Hk].
  destruct Hb as [m Hm].
  exists (k + m).
  lia.
Qed.

Theorem no_todos_impares : ~ (forall n : nat, impar n).
Proof.
  intros H.
  destruct (H 2) as [k Hk].
  lia.
Qed.

Theorem par_o_impar : forall n : nat, par n \/ impar n.
Proof.
  intros n.
  induction n as [| k HI].
  - left.
    exists 0.
    reflexivity.
  - destruct HI as [Hp | Hi].
    + right.
      destruct Hp as [m Hm].
      exists m.
      lia.
    + left.
      destruct Hi as [m Hm].
      exists (m + 1).
      lia.
Qed.

Theorem cuadrado_impar : forall n : nat, impar (n * n) -> impar n.
Proof.
  intros n H.
  destruct (par_o_impar n) as [Hp | Hi].
  - destruct Hp as [k Hk].
    destruct H as [m Hm].
    exfalso.
    rewrite Hk in Hm.
    lia.
  - exact Hi.
Qed.

Theorem gauss : forall n : nat, 2 * suma n = n * (n + 1).
Proof.
  intros n.
  induction n as [| k HI].
  - reflexivity.
  - simpl suma.
    lia.
Qed.

(* Ejercicios *)

Theorem modus_ponens : forall p q : Prop, p /\ (p -> q) -> q.
Proof.
  intros p q H.
  destruct H as [Hp Hpq].
  apply Hpq.
  exact Hp.
Qed.

Theorem o_conmuta : forall p q : Prop, p \/ q -> q \/ p.
Proof.
  intros p q H.
  destruct H as [Hp | Hq].
  - right.
    exact Hp.
  - left.
    exact Hq.
Qed.

Theorem sigue_simple : forall vacia negativo : bool,
  negb (orb vacia negativo) = andb (negb vacia) (negb negativo).
Proof.
  intros vacia negativo.
  destruct vacia, negativo.
  - reflexivity.
  - reflexivity.
  - reflexivity.
  - reflexivity.
Qed.

Theorem contrapositiva : forall p q : Prop, (p -> q) -> (~ q -> ~ p).
Proof.
  intros p q H Hnq Hp.
  apply Hnq.
  apply H.
  exact Hp.
Qed.

Theorem distributiva : forall p q r : Prop,
  p /\ (q \/ r) -> (p /\ q) \/ (p /\ r).
Proof.
  intros p q r H.
  destruct H as [Hp Ho].
  destruct Ho as [Hq | Hr].
  - left.
    split.
    + exact Hp.
    + exact Hq.
  - right.
    split.
    + exact Hp.
    + exact Hr.
Qed.

Theorem implicacion : forall p q : Prop, (p -> q) <-> ~ p \/ q.
Proof.
  intros p q.
  split.
  - intros H.
    destruct (classic p) as [Hp | Hnp].
    + right.
      apply H.
      exact Hp.
    + left.
      exact Hnp.
  - intros H Hp.
    destruct H as [Hnp | Hq].
    + exfalso.
      apply Hnp.
      exact Hp.
    + exact Hq.
Qed.

Theorem reciproca_falsa :
  ~ (forall p q : Prop, (p -> q) -> (q -> p)).
Proof.
  intros H.
  apply (H False True).
  - intros F.
    exact I.
  - exact I.
Qed.

Theorem no_existe : forall P : nat -> Prop,
  ~ (exists x, P x) -> forall x, ~ P x.
Proof.
  intros P H x Hx.
  apply H.
  exists x.
  exact Hx.
Qed.

Theorem siempre_hay_mayor : forall x : nat, exists y : nat, x < y.
Proof.
  intros x.
  exists (x + 1).
  lia.
Qed.

Theorem no_hay_maximo : ~ (exists y : nat, forall x : nat, x < y).
Proof.
  intros H.
  destruct H as [y Hy].
  specialize (Hy y).
  lia.
Qed.

Theorem cuadrado_par : forall n : nat, par n -> par (n * n).
Proof.
  intros n H.
  destruct H as [k Hk].
  exists (2 * k * k).
  rewrite Hk.
  lia.
Qed.

Theorem suma_dos_impares : forall a b : nat,
  impar a -> impar b -> par (a + b).
Proof.
  intros a b Ha Hb.
  destruct Ha as [k Hk].
  destruct Hb as [m Hm].
  exists (k + m + 1).
  lia.
Qed.

Theorem tres_n_mas_2 : forall n : nat, par (3 * n + 2) -> par n.
Proof.
  intros n H.
  destruct (par_o_impar n) as [Hp | Hi].
  - exact Hp.
  - exfalso.
    destruct H as [m Hm].
    destruct Hi as [k Hk].
    lia.
Qed.

Theorem siete_n_mas_4 : forall n : nat, par n <-> par (7 * n + 4).
Proof.
  intros n.
  split.
  - intros H.
    destruct H as [k Hk].
    exists (7 * k + 2).
    lia.
  - intros H.
    destruct (par_o_impar n) as [Hp | Hi].
    + exact Hp.
    + exfalso.
      destruct H as [m Hm].
      destruct Hi as [k Hk].
      lia.
Qed.

Theorem suma_impares : forall n : nat, impares n = n * n.
Proof.
  intros n.
  induction n as [| k HI].
  - reflexivity.
  - simpl impares.
    lia.
Qed.

Theorem menor_que_potencia : forall n : nat, n < 2 ^ n.
Proof.
  intros n.
  induction n as [| k HI].
  - simpl.
    lia.
  - simpl.
    lia.
Qed.

Theorem nodos_perfecto : forall h : nat, nodos h + 1 = 2 ^ (h + 1).
Proof.
  intros h.
  induction h as [| k HI].
  - reflexivity.
  - simpl.
    lia.
Qed.
