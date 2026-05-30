from rest_framework import serializers
from .models import Survey, Question, Choice

class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ['id', 'text', 'votes']


class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'choices']


class SurveySerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    total_votes = serializers.SerializerMethodField()

    class Meta:
        model = Survey
        fields = ['id', 'title', 'description', 'questions', 'total_votes', 'created_at', 'is_active']

    def get_total_votes(self, obj):
        # Calculate total votes in this survey (sum of votes for all choices in all questions of this survey)
        # Note: Since each question might have its own choices, we can count votes per question.
        # Let's return the max sum of votes for any question, or simply a list/dict of total votes per question.
        # But to keep it simple, we can return the sum of votes across all choices of the first question as a metric
        # or the sum of all votes divided by number of questions.
        # Let's count the votes of the first question, as each user votes once per question.
        first_question = obj.questions.first()
        if first_question:
            return sum(choice.votes for choice in first_question.choices.all())
        return 0
